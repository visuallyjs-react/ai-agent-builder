import { useSurface } from "@visuallyjs/browser-ui-react";
import { EVENT_UNDOREDO_UPDATE } from "@visuallyjs/browser-ui";
import React, { useContext, useEffect, useRef, useState } from "react";
import { PopupContext } from "../App";

export default function ButtonBar() {
    const diagram  = useSurface();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { confirm } = useContext(PopupContext);
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    useEffect(() => {
        if (!diagram) return;
        const onUndoRedoUpdate = (p: { undoCount: number; redoCount: number }) => {
            setCanUndo(p.undoCount > 0);
            setCanRedo(p.redoCount > 0);
        };
        diagram.model.bind(EVENT_UNDOREDO_UPDATE, onUndoRedoUpdate);
        return () => {
            diagram.model.unbind(EVENT_UNDOREDO_UPDATE, onUndoRedoUpdate);
        };
    }, [diagram]);

    if (!diagram) {
        return null;
    }

    const zoomOut = () => {
        diagram.zoomOut();
    };

    const zoomIn = () => {
        diagram.zoomIn();
    };

    const zoomToFit = () => {
        diagram.zoomToFit();
    };

    const undo = () => {
        if (canUndo) {
            diagram.model.undo();
        }
    };

    const redo = () => {
        if (canRedo) {
            diagram.model.redo();
        }
    };

    const save = () => {
        const data = diagram.model.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "workflow.json";
        a.click();
        URL.revokeObjectURL(url);
    };

    const load = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                try {
                    const data = JSON.parse(content);
                    diagram.model.clear();
                    diagram.model.load({data});
                } catch (err) {
                    console.error("Failed to parse file", err);
                    confirm({
                        title: "Could Not Load Workflow",
                        message: "The selected file could not be parsed as valid JSON.",
                        confirmLabel: "OK",
                        hideCancel: true,
                        onConfirm: () => {}
                    });
                }
            };
            reader.readAsText(file);
        }
        // reset input
        event.target.value = "";
    };

    const newWorkflow = () => {
        confirm({
            title: "Start New Workflow?",
            message: "This will clear the current workflow. Are you sure?",
            confirmLabel: "New Workflow",
            onConfirm: () => {
                diagram.model.clear();
                diagram.model.addNode({
                    type: "trigger",
                    name: "New Trigger",
                    summary: "Configure this trigger"
                });
                diagram.zoomToFit();
            }
        });
    };

    const disabledStyle = { opacity: 0.4, cursor: "not-allowed" };

    return (
        <div className="vjs-button-bar">
            <button onClick={zoomOut} title="Zoom Out" aria-label="Zoom Out">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
            </button>
            <button onClick={zoomIn} title="Zoom In" aria-label="Zoom In">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="11" y1="8" x2="11" y2="14"></line>
                    <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
            </button>
            <button onClick={zoomToFit} title="Zoom To Fit">
                <img src="/icons/zoom-to-fit.svg" width="16" height="16" alt="Zoom To Fit" />
                <span>Zoom To Fit</span>
            </button>
            <div className="vjs-button-bar-separator" />
            <button onClick={undo} disabled={!canUndo} style={!canUndo ? disabledStyle : undefined} title="Undo">
                <img src="/icons/undo.svg" width="16" height="16" alt="Undo" />
                <span>Undo</span>
            </button>
            <button onClick={redo} disabled={!canRedo} style={!canRedo ? disabledStyle : undefined} title="Redo">
                <img src="/icons/redo.svg" width="16" height="16" alt="Redo" />
                <span>Redo</span>
            </button>
            <div className="vjs-button-bar-separator" />
            <button onClick={save} title="Save">
                <img src="/icons/save.svg" width="16" height="16" alt="Save" />
                <span>Save</span>
            </button>
            <button onClick={load} title="Load">
                <img src="/icons/load.svg" width="16" height="16" alt="Load" />
                <span>Load</span>
            </button>
            <button onClick={newWorkflow} title="New">
                <img src="/icons/plus.svg" width="16" height="16" alt="New" />
                <span>New</span>
            </button>
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
                accept=".json"
            />
        </div>
    );
}
