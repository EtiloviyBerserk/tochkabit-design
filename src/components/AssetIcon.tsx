import { RussianRuble } from "lucide-react";
import type { Asset } from "../market";
import "./AssetIcon.css";

export function AssetIcon({ asset, className = "", large = false }: {
  asset: Asset;
  className?: string;
  large?: boolean;
}) {
  return (
    <span className={`asset-icon asset-icon-${asset.toLowerCase()}${large ? " asset-icon-large" : ""} ${className}`} aria-hidden="true">
      {asset === "RUB" ? <RussianRuble strokeWidth={2} /> :
        <img src={`/assets/currencies/${asset.toLowerCase()}.svg`} alt="" width="24" height="24" />}
    </span>
  );
}
