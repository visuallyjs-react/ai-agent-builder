---
documentationVersion: 1
visuallyjsVersion: 2
ready: true
---

# AI Agent Builder in React

Visually design AI agent workflows with configurable triggers, actions from third-party providers, conditional branching, custom agent prompts and skills, automatic layout and a property inspector for configuring individual steps.

> **For coding agents.** This guide explains how the starter works and where to make changes. If you already have it running, jump to [Architecture](#architecture).

## Architecture

[App](src/App.tsx) wraps the VisuallyJs surface in `SurfaceProvider`. The model owns nodes, ports and connections. React tracks the active popup, action browser and confirmation dialog. `PopupContext` lets nested controls request these dialogs with callbacks that know which object to change.

## Project structure

- [model-options.ts](src/model-options.ts) initialises agents and decisions and maps condition records to ports.
- [model-operations.ts](src/model-operations.ts) groups graph mutations into transactions. Start here for branch insertion, replacement and deletion.
- [Inspector.tsx](src/Inspector.tsx) resolves actions and renders configuration fields. [ActionBrowser](src/components/ActionBrowser.tsx) fetches the choices offered to users.

## Initialisation

Run the Vite development script in [package.json](package.json). [main.tsx](src/main.tsx) imports [index.css](src/index.css) for the core and builder styles, then mounts App with the [sample workflow](public/dataset.json) URL. The surface comes from `@visuallyjs/browser-ui-react`.

Serve [actions.json](public/actions.json) and [triggers.json](public/triggers.json) at the host root. Changing the workflow URL leaves those catalogue requests unchanged.

## Data model

The initial trigger stores its provider and event separately. Decision and agent factories supply two default conditions. Each condition ID identifies a branch port within its parent. This excerpt from the model options shows how node data becomes ports.

```ts
portExtractor:(o:ObjectData) => {
    return o.conditions || []
},
```

The complementary `portUpdater` writes port data back to the conditions list. Agents additionally carry a skills list.

## Rendering

[Render options](src/render-options.ts) use hierarchy layout and directed edges with bottom and top anchors. [View options](src/view-options.tsx) choose distinct trigger, decision, agent and placeholder components. The edge overlay reads the source port label. Clicking it selects that port for editing.

## User interactions

Adding a condition through the inspector calls `addCondition`. It generates an ID and adds the port, a placeholder node and the connecting edge in one transaction. This gives the new branch a visible endpoint before the user chooses an action.

## Custom functionality

`replacePlaceholder` saves the incoming source before removing the placeholder. It connects that source to a factory-created node and checks whether the parent still has a spare placeholder. A new agent or decision also gets its own branch endpoints. Deleting a vertex through `deleteVertex` recursively removes downstream vertices.

## Extending the application

- Add an action to an existing provider in the actions catalogue. Follow the GitHub example's property definitions. Select the new action and verify its inspector fields.
- To change the default number of branches, update the factories and `attachPlaceholders` together. Check every new port has a corresponding endpoint.

## Related documentation

See [Adding interactivity](https://visuallyjs.com/docs/apps/adding-interactivity?lib=react) for binding events to model changes.
