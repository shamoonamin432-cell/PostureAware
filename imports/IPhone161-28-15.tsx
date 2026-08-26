import svgPaths from "./svg-9z8qfakhi5";
import imgIPhone161 from "figma:asset/2e65359ae2e5a1403e5c9df22309fd56a30f2cc2.png";

export default function IPhone() {
  return (
    <div className="relative rounded-[50px] size-full" data-name="iPhone 16 - 1">
      <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none rounded-[50px] size-full" src={imgIPhone161} />
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <div className="absolute bg-[#dc952b] h-[69px] left-[84px] rounded-[30px] top-[676px] w-[242px]" />
        <p className="absolute font-['Poppins:Bold',sans-serif] h-[56px] leading-[normal] left-[109px] not-italic text-[20px] text-black top-[697px] w-[140px]">{`Get started  `}</p>
        <div className="absolute flex inset-[79.34%_22.9%_12.87%_60.31%] items-center justify-center">
          <div className="flex-none h-[48.196px] rotate-[40deg] w-[45.715px]">
            <div className="relative size-full" data-name="Vector">
              <div className="absolute inset-[-3.11%_-4.9%_-3.11%_-3.28%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 49.4535 51.1968">
                  <path d={svgPaths.p1b687900} id="Vector" opacity="0.4" stroke="var(--stroke-0, #424242)" strokeLinecap="round" strokeWidth="3" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border-[10px] border-black border-solid inset-0 pointer-events-none rounded-[50px]" />
    </div>
  );
}