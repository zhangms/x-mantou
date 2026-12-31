import Darwin
import Foundation

enum SolarAssetServerError: Error {
    case missingAssets
    case socketFailed
    case bindFailed
    case listenFailed
}

final class SolarAssetServer {
    private let root: URL
    private let acceptQueue = DispatchQueue(label: "solar-asset-server.accept")
    private let clientQueue = DispatchQueue(
        label: "solar-asset-server.clients",
        attributes: .concurrent
    )
    private var listener: Int32 = -1
    private var running = true
    let port: UInt16

    init() throws {
        guard let resourceRoot = Bundle.main.resourceURL else {
            throw SolarAssetServerError.missingAssets
        }
        root = resourceRoot.appendingPathComponent("dist", isDirectory: true)
        guard FileManager.default.fileExists(atPath: root.path) else {
            throw SolarAssetServerError.missingAssets
        }
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        guard fd >= 0 else {
            throw SolarAssetServerError.socketFailed
        }
        var reuse: Int32 = 1
        setsockopt(
            fd,
            SOL_SOCKET,
            SO_REUSEADDR,
            &reuse,
            socklen_t(MemoryLayout<Int32>.size)
        )
        var address = sockaddr_in()
        address.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        address.sin_family = sa_family_t(AF_INET)
        address.sin_port = 0
        address.sin_addr = in_addr(s_addr: inet_addr("127.0.0.1"))
        let bound = withUnsafePointer(to: &address) { pointer in
            pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPointer in
                bind(fd, sockaddrPointer, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        guard bound == 0 else {
            Darwin.close(fd)
            throw SolarAssetServerError.bindFailed
        }
        guard listen(fd, 8) == 0 else {
            Darwin.close(fd)
            throw SolarAssetServerError.listenFailed
        }
        var localAddress = sockaddr_in()
        var localLength = socklen_t(MemoryLayout<sockaddr_in>.size)
        let named = withUnsafeMutablePointer(to: &localAddress) { pointer in
            pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPointer in
                getsockname(fd, sockaddrPointer, &localLength)
            }
        }
        guard named == 0 else {
            Darwin.close(fd)
            throw SolarAssetServerError.bindFailed
        }
        port = UInt16(bigEndian: localAddress.sin_port)
        listener = fd
        acceptQueue.async { [weak self] in
            self?.acceptLoop()
        }
    }

    deinit {
        close()
    }

    func close() {
        running = false
        if listener >= 0 {
            shutdown(listener, SHUT_RDWR)
            Darwin.close(listener)
            listener = -1
        }
    }

    private func acceptLoop() {
        let listenerFD = listener
        while running {
            var address = sockaddr()
            var length = socklen_t(MemoryLayout<sockaddr>.size)
            let client = withUnsafeMutablePointer(to: &address) { pointer in
                pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPointer in
                    accept(listenerFD, sockaddrPointer, &length)
                }
            }
            if client < 0 {
                if errno == EINTR {
                    continue
                }
                break
            }
            var noSigPipe: Int32 = 1
            setsockopt(
                client,
                SOL_SOCKET,
                SO_NOSIGPIPE,
                &noSigPipe,
                socklen_t(MemoryLayout<Int32>.size)
            )
            clientQueue.async { [weak self] in
                self?.handle(client)
            }
        }
    }

    private func handle(_ client: Int32) {
        defer { Darwin.close(client) }

        guard let request = readRequest(client) else { return }
        let parts = request.split(
            separator: " ",
            maxSplits: 2,
            omittingEmptySubsequences: true
        )
        guard parts.count >= 2, parts[0] == "GET" else {
            respond(
                client,
                status: 405,
                reason: "Method Not Allowed",
                contentType: "text/plain",
                body: Data()
            )
            return
        }
        var target = String(parts[1])
        if let query = target.firstIndex(of: "?") {
            target = String(target[..<query])
        }
        let decoded = target.removingPercentEncoding ?? target
        let relative = decoded == "/"
            ? "index.html"
            : String(decoded.drop(while: { $0 == "/" }))
        guard let body = readAsset(relative) else {
            respond(
                client,
                status: 404,
                reason: "Not Found",
                contentType: "text/plain",
                body: Data()
            )
            return
        }
        respond(
            client,
            status: 200,
            reason: "OK",
            contentType: contentType(for: relative),
            body: body
        )
    }

    private func readRequest(_ client: Int32) -> String? {
        let terminator = Data("\r\n\r\n".utf8)
        var data = Data()
        var buffer = [UInt8](repeating: 0, count: 4096)
        while data.count < 16384 {
            let count = buffer.withUnsafeMutableBytes { pointer in
                recv(client, pointer.baseAddress, buffer.count, 0)
            }
            if count <= 0 {
                break
            }
            data.append(contentsOf: buffer[0..<count])

            if data.range(of: terminator) != nil {
                break
            }
        }
        guard let headerEnd = data.range(of: terminator) else {
            return nil
        }
        let headerData = data.subdata(in: 0..<headerEnd.lowerBound)
        return String(data: headerData, encoding: .utf8)
    }

    private func readAsset(_ relative: String) -> Data? {
        if relative.isEmpty || relative.hasPrefix("/") || relative.contains("..") {
            return nil
        }
        let fileURL = root.appendingPathComponent(relative)
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(
            atPath: fileURL.path,
            isDirectory: &isDirectory
        ), !isDirectory.boolValue else {
            return nil
        }
        return try? Data(contentsOf: fileURL)
    }

    private func respond(
        _ client: Int32,
        status: Int,
        reason: String,
        contentType: String,
        body: Data
    ) {
        let header = "HTTP/1.1 \(status) \(reason)\r\n"
            + "Content-Type: \(contentType)\r\n"
            + "Content-Length: \(body.count)\r\n"
            + "Cache-Control: no-store\r\n"
            + "Connection: close\r\n\r\n"
        var response = Data(header.utf8)
        response.append(body)
        sendAll(client, response)
    }

    private func sendAll(_ client: Int32, _ data: Data) {
        data.withUnsafeBytes { rawBuffer in
            guard let base = rawBuffer.baseAddress?.assumingMemoryBound(to: UInt8.self) else {
                return
            }
            var sent = 0
            while sent < data.count {
                let count = send(
                    client,
                    UnsafeRawPointer(base + sent),
                    data.count - sent,
                    0
                )
                if count <= 0 {
                    if errno == EINTR {
                        continue
                    }
                    return
                }
                sent += count
            }
        }
    }

    private func contentType(for path: String) -> String {
        let lower = path.lowercased()
        if lower.hasSuffix(".html") { return "text/html; charset=utf-8" }
        if lower.hasSuffix(".js") { return "text/javascript; charset=utf-8" }
        if lower.hasSuffix(".css") { return "text/css; charset=utf-8" }
        if lower.hasSuffix(".json") { return "application/json; charset=utf-8" }
        if lower.hasSuffix(".svg") { return "image/svg+xml" }
        if lower.hasSuffix(".png") { return "image/png" }
        if lower.hasSuffix(".jpg") || lower.hasSuffix(".jpeg") {
            return "image/jpeg"
        }
        if lower.hasSuffix(".webp") { return "image/webp" }
        if lower.hasSuffix(".ico") { return "image/x-icon" }
        if lower.hasSuffix(".woff2") { return "font/woff2" }
        if lower.hasSuffix(".woff") { return "font/woff" }
        if lower.hasSuffix(".ttf") { return "font/ttf" }
        if lower.hasSuffix(".glb") { return "model/gltf-binary" }
        if lower.hasSuffix(".wasm") { return "application/wasm" }
        return "application/octet-stream"
    }
}
