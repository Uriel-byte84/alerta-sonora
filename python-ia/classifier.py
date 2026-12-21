import asyncio
import json
import websockets

async def handler(websocket):
    async for message in websocket:
        try:
            data = json.loads(message)
        except json.JSONDecodeError:
            continue

        nivel = data.get("nivel", 0)
        modo = data.get("modo", "Manual")

        if nivel >= 70:
            etiqueta = "pico_critico"
        elif nivel >= 40:
            etiqueta = "ruido_fuerte"
        else:
            etiqueta = "ambiente"

        respuesta = {
            "tipo": "clasificacion",
            "etiqueta": etiqueta,
            "nivel": nivel,
            "modo": modo,
            "origen": data.get("origen", "desconocido"),
            "hora": data.get("hora", ""),
        }
        await websocket.send(json.dumps(respuesta))

async def main():
    async with websockets.serve(handler, "0.0.0.0", 8765):
        print("Clasificador Python escuchando en ws://0.0.0.0:8765")
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())
