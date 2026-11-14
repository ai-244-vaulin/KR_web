Last edit: 2026-02-27

### Debug FrontEnd with vscode debug
Set this in `.vscode/launch.js`:
```json
{
    "version": "0.2.0",
    "configurations": [
		{
			"name": "Debug FrontEnd",
			"request": "launch",
			"type": "firefox",
			"url": "http://localhost:3000",
			"webRoot": "${workspaceFolder}"
		}
    ]
}
```
And run it. It opens your browser in 'robot mode'. Set breakpoint in your client side's code.

However, you maybe need to change `type` field to your browser.