const ART = {
  local: "/images/services/hourly.png?v=4",
  outstation: "/images/services/outstation.png?v=4",
  airport: "/images/services/airport.png?v=4",
  school: "/images/services/monthly.png?v=4",
  corporate: "/images/services/corporate.png?v=4",
  valet: "/images/services/driver.png?v=4"
};

export default function CallDriverServiceIcon({ id, className = "h-11 w-11" }) {
  const src = ART[id] || ART.local;
  return <img src={src} alt="" className={`${className} object-contain`} />;
}
