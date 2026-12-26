"use client";
import {usePathname} from "next/navigation";
import Curve from "@/components/Curve";

export default function CalculatorLayout({children}:{children:React.ReactNode}){
  const path=usePathname().split("/").filter(Boolean);
  return <>
    {children}
    {path.length===2 && <div className="mt-6 max-w-3xl">
      <Curve key={path[1]} id={path[1]} label="Исследовать на отдельном примере"/>
    </div>}
  </>;
}
