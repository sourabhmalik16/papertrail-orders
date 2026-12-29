import Link from "next/link";

export default function OrderNotFound() {
  return (
    <>
      <h1>Order not found</h1>
      <p>
        Check the reference, or <Link href="/">go back to all orders</Link>.
      </p>
    </>
  );
}
