import Icon from "./Icon.jsx";
import { serviceFor } from "../utils/services.js";

export default function ServiceBadge({ category, size = "h-11 w-11" }) {
  const s = serviceFor(category);
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl ${s.chip} ${size}`}>
      <Icon name={s.icon} className="h-1/2 w-1/2" />
    </span>
  );
}
