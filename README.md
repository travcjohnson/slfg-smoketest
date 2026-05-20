# slfg-smoketest

Smallest end-to-end smoke test of the SLFG (`/compound-engineering:slfg`) autonomous engineering workflow.

The repo starts as a single static HTML page that says **Welcome**. The SLFG workflow takes a feature description and drives it through:

1. `/ce:plan`
2. `/compound-engineering:deepen-plan`
3. `/ce:work` (swarm mode)
4. parallel `/ce:review` + `/compound-engineering:test-browser`
5. `/compound-engineering:resolve_todo_parallel`
6. `/compound-engineering:feature-video`
7. emits `<promise>DONE</promise>`

The feature SLFG builds: a **Make my day** button that reveals a random emoji + greeting on click.

## Run locally

```bash
npm start
# open http://localhost:3000
```
