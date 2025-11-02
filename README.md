# Psaltes / *"Chanters"*

A simple web app for groups of people who are reading the Psalms every day.

## Setup

To create a group, first enter your name and create a unique username.
- Select the start and end dates
	- (offset by -8 hours from the start date; sundown day before start to sundown day before end)
- Copy the invite link and send it to whoever you want
- On the evening before the start date, the list of participants will be locked.

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Developing

Once you've created a project and installed dependencies with `bun install`, start a development server:

```sh
bun --bun run dev

# or start the server and open the app in a new browser tab
bun --bun run dev -- --open
```

## Building

To create a production version of your app:

```sh
bun --bun run build
```

You can preview the production build with `bun --bun run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
