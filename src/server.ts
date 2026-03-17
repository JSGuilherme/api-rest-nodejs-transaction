import { app } from "./app";
import { env } from "./env/index";

app.listen({
    port: env.PORT,
}).then(() => {
    let now = new Date();
    let nowPTBR = now.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'long',
    });
    console.log('HTTP Server Running: \n', nowPTBR);
});