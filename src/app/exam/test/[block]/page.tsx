import {notFound} from "next/navigation";
import Quiz from "../../Quiz";

export function generateStaticParams(){return ["1","2","3"].map(block=>({block}))}
export default function Page({params}:{params:{block:string}}){
 if(!["1","2","3"].includes(params.block))notFound();
 return <Quiz key={params.block} block={Number(params.block)}/>;
}
