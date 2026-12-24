
interface PlaceholderPageProps {
  title: string;
  description: string;
}

function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <p className="mb-2 text-sm font-medium text-[#b5a8ff]">
        AI CONTENT STUDIO
      </p>

      <h1 className="text-3xl font-bold text-white">
        {title}
      </h1>

      <p className="mt-3 text-gray-400">
        {description}
      </p>

      <div className="mt-8 rounded-2xl border border-[#292d3d] bg-[#191c28] p-8">
        <p className="text-sm text-gray-400">
          This section is ready for implementation.
        </p>
      </div>
    </div>
  );
}

export default PlaceholderPage;
