# blackfox-tv-module

TizenBrew application module. Opens the BLACKFOX TV interface served on the local network in full screen on a Samsung Tizen TV.

- No address, account or media is stored in this repository.
- On first launch the module finds the server on the local network by itself (port 8500); if it cannot, it asks for the address (for example `192.168.1.20:8500`) and remembers it on the TV.

## Install

In TizenBrew: Module Manager > Add, then enter:

```
gh/killerbeeguyver-lgtm/blackfox-tv-module
```

TizenBrew loads modules through jsDelivr, which serves GitHub repositories directly (no npm publication needed).
To open BLACKFOX TV automatically when TizenBrew starts, set it as the auto-launch module in TizenBrew's module list.

License: MIT
