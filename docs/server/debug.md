Last edit: 2026-02-27 

### How to debug jest's tests
See infomation here: https://jestjs.io/docs/troubleshooting

In my situation i use vscode debugger:
```json
// $ROOT_FOLDER_OF_PROJECT/.vscode/launch.json
{
  "name": "Debug All Jest Tests",
  "type": "node",
  "request": "launch",
  "runtimeArgs": [
    "--experimental-vm-modules",
    "node_modules/jest/bin/jest.js",
    "--",
    "${workspaceFolder}/server/src/tests",
    "--runInBand"
  ],
  "env": {
    "DEBUG_MODE": "true"
  },
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
},
```
This cofig is same as recomaned in [doc](https://jestjs.io/docs/troubleshooting#debugging-in-vs-code).
HOWEVER, there is an issue. They use `${workspaceRoot}` which is [deprecated](https://stackoverflow.com/a/50215725/22418845). So use `${workspaceFolder}` instead (see more [here](https://code.visualstudio.com/docs/reference/variables-reference)).
In my case i also set in config `--input-type=commonjs` because i use commonJS syntax in tests to avoid error from [jest about syntax](https://jestjs.io/docs/ecmascript-modules) and not to use ecmascript syntax which is set as main in my project (`"type":"module"` in `package.json`).

#### Debug one test
If you want to debug one certain test and not run all test use this:
```json
{
  "name": "Debug Jest Certain Tests",
  "type": "node",
  "request": "launch",
  "runtimeArgs": [
    "--experimental-vm-modules",
    "node_modules/jest/bin/jest.js",
    "--",
    "<WRITE_HERE_YOUR_TEST_NAME>",
    "--runInBand"
  ],
  "env": {
    "DEBUG_MODE": "true"
  },
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
},
```

### How to debug server (backend) side (with vscode)
In vscode set [Auto Attach](https://code.visualstudio.com/docs/nodejs/nodejs-debugging#_auto-attach) setting with `onlyWithFlag` option and run with nodejs flag `--inspect` like that:
```
node --inspect src/index.js
``` 
In this case VS code automaticly sees this flag and start debug session.

Note: Idk does it work with flag `--inspect-brk`.