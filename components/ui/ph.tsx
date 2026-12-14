import { splitPlaceholders } from "@/lib/placeholder";

/*
  Renders a string from the content files, turning any [PLACEHOLDER] inside it
  into a visibly unfinished chip. Using this everywhere content is printed is
  what guarantees a missing figure can never pass for a real one.
*/
export default function Ph({ text }: { text: string }) {
  const parts = splitPlaceholders(text);
  if (parts.length === 1 && !parts[0].placeholder) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        part.placeholder ? (
          <span key={i} className="pending" data-placeholder title="Still to be filled in">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
