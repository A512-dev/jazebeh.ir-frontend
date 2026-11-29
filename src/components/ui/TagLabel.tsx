interface TagLabelProps {
  title?: string | null;
  id: number;
}

export default function TagLabel({ title, id }: TagLabelProps) {
  return (
    <>
      {title?.trim()} <bdi dir='ltr'>#{id}</bdi>
    </>
  );
}
