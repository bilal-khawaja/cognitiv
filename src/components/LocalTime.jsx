import { useEffect, useState } from 'react'

const formatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Karachi', // Pakistan time, whatever the visitor's zone.
})

const format = () =>
  formatter.format(new Date()).replace('AM', 'a.m.').replace('PM', 'p.m.')

// Its own component, so a tick re-renders only the time.
function LocalTime() {
  const [time, setTime] = useState(format)

  useEffect(() => {
    // The state only changes, and re-renders, when the minute does.
    const id = window.setInterval(() => setTime(format()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return <span className="tabular-nums">{time}</span>
}

export default LocalTime
