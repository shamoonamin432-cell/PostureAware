import svgPaths from "./svg-qiro3pdd8y";
import imgIPhone161 from "figma:asset/2e65359ae2e5a1403e5c9df22309fd56a30f2cc2.png";

interface IPhoneProps {
  onButtonClick?: () => void;
}

export default function IPhone({ onButtonClick }: IPhoneProps) {
  return (
    <div className="overflow-clip relative rounded-[40px] size-full" data-name="iPhone 16 - 1">
      <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none rounded-[40px] size-full" src={imgIPhone161} />
      <div 
        className="absolute left-[272px] size-[50px] top-[683px] cursor-pointer"
        onClick={onButtonClick}
      >
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 50 50">
          <g id="Frame 4">
            <circle cx="25" cy="25" fill="var(--fill-0, black)" id="Ellipse 1" r="25" />
            <path d={svgPaths.p33943c00} fill="var(--stroke-0, white)" id="Line 1" />
          </g>
        </svg>
      </div>
    </div>
  );
}