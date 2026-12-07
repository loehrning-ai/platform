# Your own services

The five steps work for any small app. Start with a copy of `workspace/services.csv` and replace the four rows with your services.

## What to write down per service
- `public`: can anyone on the internet reach it (yes or no)
- `login`: does it sit behind a sign-in page
- `stateful`: does it hold data that must survive a restart
- `scheduled`: does it run on a schedule (write the interval) or only when called
- `people`: how many people use it per month, rounded

## Rules for your data
- Write names of services and variables only. Never paste a password, a key or a token into Claude. A secret has no place in a file you upload.
- No real customer data. If Claude must see logs, remove names and addresses first.
- Claude writes the script, you read it, you run it with `--dry-run`, and a person applies it.

## Then
Send `prompts/own-app.md` with your file. Claude will give you the target, the region, the trigger and one sentence of reason per service, and the three-line summary for every action it suggests. Check the region yourself: it must be an EU place by name.
