// Full-screen block. min-h (not h) lets content grow on short screens.
function Section({ className = '', children, ...props }) {
  return (
    <section
      className={`relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-6 py-16 ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}

export default Section
