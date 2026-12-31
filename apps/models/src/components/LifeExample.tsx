type LifeExampleProps = {
  text: string;
};

export function LifeExample({ text }: LifeExampleProps) {
  return (
    <div className="life-example">
      <span className="life-example-label">先看生活例子</span>
      <p>{text}</p>
    </div>
  );
}
