export type Sale = { from?: string; was: string; now: string };

export function SalePrice({ from, was, now }: Sale) {
  return (
    <>
      {from ? `${from} ` : null}
      <span className="sale-was">{was}</span>
      <b className="sale-now"> {now}</b>
    </>
  );
}
