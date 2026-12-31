import { useRef, useState, type KeyboardEvent } from 'react';
import type { DatasetFile, ModelMeta } from '../modelCatalog';
import { tokenizeCode } from './highlightCode';

type TabId = 'code' | 'data';

type CodeDatasetTabsProps = {
  meta: ModelMeta;
  dataset: DatasetFile<unknown> | null;
};

const downloadBlob = (content: string, fileName: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function CodeDatasetTabs({ meta, dataset }: CodeDatasetTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('code');
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    code: null,
    data: null,
  });
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'code', label: '实现代码' },
    { id: 'data', label: '数据集预览' },
  ];

  const selectTab = (id: TabId, moveFocus = false) => {
    setActiveTab(id);
    if (moveFocus) {
      tabRefs.current[id]?.focus();
    }
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }
    selectTab(tabs[nextIndex].id, true);
  };

  const downloadDataset = () => {
    if (!dataset) {
      return;
    }
    downloadBlob(JSON.stringify(dataset, null, 2), meta.datasetFile, 'application/json');
  };

  const rows = dataset?.rows ?? [];
  const columns = dataset?.columns ?? meta.datasetColumns;
  const previewRows = rows.slice(0, 8);
  const codeLines = tokenizeCode(meta.source.replace(/\n$/, ''));

  return (
    <section className="section" aria-labelledby="code-heading">
      <div className="section-head">
        <h2 id="code-heading">代码与数据集</h2>
      </div>
      <div className="tabs">
        <div className="tablist" role="tablist" aria-label="代码与数据集">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[tab.id] = element;
              }}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className="tab"
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div
          id="panel-code"
          role="tabpanel"
          aria-labelledby="tab-code"
          hidden={activeTab !== 'code'}
        >
          <div className="tab-panel">
            <div className="tab-toolbar">
              <div>
                <strong>{meta.codeFile}</strong>
              </div>
              <button
                type="button"
                className="secondary"
                onClick={() => downloadBlob(meta.source, meta.codeFile, 'text/typescript')}
              >
                下载代码
              </button>
            </div>
            <pre className="code-block" tabIndex={0}>
              <code className="code-lines">
                {codeLines.map((tokens, index) => (
                  <span className="code-line" key={index}>
                    <span className="code-line-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className="code-line-text">
                      {tokens.length === 0
                        ? ' '
                        : tokens.map((token, tokenIndex) => (
                            <span
                              className={
                                token.kind === 'plain'
                                  ? undefined
                                  : `code-token code-token-${token.kind}`
                              }
                              key={tokenIndex}
                            >
                              {token.text}
                            </span>
                          ))}
                    </span>
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
        <div
          id="panel-data"
          role="tabpanel"
          aria-labelledby="tab-data"
          hidden={activeTab !== 'data'}
        >
          <div className="tab-panel">
            <div className="tab-toolbar">
              <div>
                <strong>{dataset?.name ?? meta.datasetName}</strong>
                <span>
                  {dataset?.description ?? meta.datasetDescription}
                  {dataset ? ` 共 ${dataset.rows.length} 条样本。` : ''}
                </span>
              </div>
              <button type="button" className="secondary" onClick={downloadDataset} disabled={!dataset}>
                下载数据集
              </button>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    {columns.map((column) => (
                      <th scope="col" key={column.key}>
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      {columns.map((column) => (
                        <td key={column.key}>
                          {String((row as Record<string, unknown>)[column.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="table-note">仅预览前 8 条，完整数据请下载 JSON 文件。</p>
          </div>
        </div>
      </div>
    </section>
  );
}
