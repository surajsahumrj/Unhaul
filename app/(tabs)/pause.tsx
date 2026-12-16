import { Guide } from "../../Guide";
export default function Screen() {
  return (
    <Guide
      label="PAUSE"
      title="YOUR CART CAN WAIT."
      intro="Give each want its own 21 days. Check in along the way, then choose to let go, wait longer, reuse or buy intentionally. Skip the wait for urgent needs."
      empty="No products on pause · ₹0 pending"
      phase={3}
      features="Pause Cart, five questions and challenge tracking."
      question="WOULD YOU WANT IT WITHOUT THE HYPE?"
    />
  );
}
