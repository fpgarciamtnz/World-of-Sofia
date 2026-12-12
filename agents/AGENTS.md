## Drop

Usa siempre el servidor MCP `executor` para todas las operaciones de Drop, incluidas las lecturas, los comentarios y la publicación. Busca `tools.drop` en Executor y usa el `accountId` de la conexión de Drop llamada `Default`. Antes de usar la cuenta por primera vez en cada sesión, comprueba que el SHA-256 del `accountId` en UTF-8 sin salto de línea sea `085a390d374b57425e4f05f369b57aaaa77dcba3ed53da7da2538eb57529ecd7`. Si no coincide, detente.

Consulta `list_folders` antes de crear un Drop y comprueba el propietario con `read_drop` después de publicarlo. El autor de una versión puede ser distinto del propietario.

Si Executor no está disponible, falla la autenticación o no puedes identificar la cuenta de forma inequívoca, detén la operación y explica el problema. No uses el conector directo de ChatGPT, otro MCP de Drop ni la web como alternativa.
