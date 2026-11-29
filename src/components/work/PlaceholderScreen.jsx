// Stands in for a project's video: a rough page layout with the project's name.
// Sizes are in cqw, so it scales with the phone.
function PlaceholderScreen({ title, colors: [from, to] }) {
  return (
    <div
      style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
      className="flex size-full flex-col gap-[4cqw] px-[6cqw] pt-[17cqw] pb-[6cqw] text-white"
    >
      <div className="h-[38%] rounded-[5cqw] bg-white/20" />
      <p className="text-[8cqw] font-semibold">{title}</p>
      <div className="h-[2.5cqw] w-4/5 rounded-full bg-white/30" />
      <div className="h-[2.5cqw] w-3/5 rounded-full bg-white/30" />
      <div className="grid flex-1 grid-cols-2 gap-[3cqw]">
        <div className="rounded-[4cqw] bg-white/15" />
        <div className="rounded-[4cqw] bg-white/15" />
      </div>
      <p className="text-center text-[4.5cqw] text-white/70">Video coming soon</p>
    </div>
  )
}

export default PlaceholderScreen
