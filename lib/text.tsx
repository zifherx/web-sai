export const parseBoldText = (text: string) => {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-headOffice-bold text-gray-custom-900">
        {part}
      </strong>
    ) : (
      part
    )
  )
}
