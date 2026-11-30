export function BrandLogo() {
  return (
    <>
      <img className="brand-mark" src="/brand/mark.svg" width="35" height="35" alt="" aria-hidden="true" />
      <span>tochkabit<span className="brand-dot">.</span></span>
    </>
  );
}

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="tochkabit — на главную">
      <BrandLogo />
    </a>
  );
}
