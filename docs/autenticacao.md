# Autenticação no Delivery

## 1. Qual a diferença entre hash e criptografia?

O hash transforma uma informação em um código, e não dá para recuperar o texto original a partir dele. Já a criptografia permite esconder uma informação e depois recuperar o conteúdo original usando uma chave.

## 2. Por que a senha não fica guardada como texto, nem criptografada?

Porque, se alguém conseguir acessar os dados do sistema, poderá descobrir as senhas se elas estiverem guardadas em texto ou puderem ser descriptografadas. Com o hash, o sistema consegue conferir a senha sem precisar guardar a senha verdadeira.

## 3. O que o salt resolve?

O salt adiciona um valor aleatório antes de gerar o hash da senha. Assim, duas pessoas que usam a mesma senha podem ter hashes diferentes, dificultando que alguém descubra senhas comparando códigos iguais.

## 4. O que vai e o que nunca vai dentro do token?

No nosso projeto, o token guarda informações necessárias para identificar o usuário, como o ID e o perfil. A senha e o hash da senha nunca devem ficar dentro do token, pois ele não é um lugar para guardar informações secretas.

## 5. Por que o login não diz se você errou o e-mail ou a senha?

Porque isso ajudaria pessoas mal-intencionadas a descobrir quais e-mails estão cadastrados no sistema. Por segurança, o sistema mostra a mesma mensagem para os dois casos: "e-mail ou senha inválidos".
