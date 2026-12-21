
import DeleteNode from "./DeleteNode";
import {Vertex} from "@visuallyjs/browser-ui";
import {JsxWrapperProps} from "@visuallyjs/browser-ui-react";

export default function DecisionNode({vertex, data, model}: JsxWrapperProps<Vertex>) {

    return (
        <div className="decision-node vjs-ai-node">
            <div className="vjs-ai-node-header">
                <div className="vjs-ai-node-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="6" y1="3" x2="6" y2="15"></line>
                        <circle cx="18" cy="6" r="3"></circle>
                        <circle cx="6" cy="18" r="3"></circle>
                        <path d="M18 9a9 9 0 0 1-9 9"></path>
                    </svg>
                </div>
                <div className="vjs-ai-node-name" title={data.name}>{data.name}</div>
                <DeleteNode vertex={vertex} model={model}/>
            </div>
            {data.conditions?.map((condition:any) => <div key={condition.id} data-vjs-port={condition.id} data-vjs-source={true}/>)}
        </div>
    );
}
