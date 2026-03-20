agora vou descrever a aplicação que quero criar e você deve atuar como um product owner e listar as user stories (considerando o modelo INVEST de escrita de user story), categorizadas por features, que pensa em criar para compor a aplicação. Traga sua sugestão apenas com os títulos das features e título das user stories para que possamo definir e depois irei te pedir para criar as user stories.

A aplicação é um sistema de mapeamento de conhecimento de um time.
O idioma da aplicação deve ser Inglês.
O acesso à aplicação deve ser usando SSO de conta Google e deverá existir os seguintes perfis de acesso:
- Admin
- Leadership
- Frontline

Cada usuário que se conectar recebe automaticamente o perfil de Frontline.

O perfil de Frontline deve ter acesso à tela de mapeamento pré-sales e mapeamento post-sales, e dentro de cada tela duas opções em abas: mapeamento tech e outra de mapeamento business. O usuário só deve conseguir ver a opção de tela referente ao seu time (pré-sales ou post-sales).
Em cada aba, ele verá os itens em uma lista e poderá se auto avaliar no nível de conhecimento em cada um deles selecionando uma das opções de uma lista que poderá ser configurável na tela de configuração de regras
Cada vez que o usuário seleciona uma opção para um item, o sistema já salva em banco automaticamente. Cada usuário só pode ter acesso à sua autoavaliação.

O perfil Leadership deve ter acesso, além da tela de autoavaliação tech e business, também à tela de configuração de mapeamento.
No mapeamento teremos a seguinte estrutura:
- Categoria
-- Item
--- Peso Pre-Sales (opçoes configuráveis na tela de configuração de regras)
--- Peso Post-Sales (opçoes configuráveis na tela de configuração de regras)
-- Tipo (seleção única com opções: Tech e Business)
-- Team (seleção múltipla com opções: Pre-Sales e Post-Sales)
Na tela de configuração de maepamento, deve ser possível cadastrar os itens e categorias, sendo possível associar um ou mais itens às categorias, podendo repetir itens dentro de categorias diferentes. Para cada relação de categoria e item, deve ser possível definir um peso para pre-sales e outro para post-sales (opçoes configuráveis na tela de configuração de regras). Para cada categoria cadastrada, além dos itens associados, deve ser possível selecionar o tipo.

O perfil Admin deve ter acesso à todas essas telas + a tela de configuração de regras e a tela de configuração de usuários.
Na tela de configuração de regras, deve ser possível configurar as opções que podem ser selecionadas para:
-> peso: as opções de peso terão id associado começando por 0, 1, 2 e 3 seguido de um texto. Serão sempre fixos 4 pesos com os ids citados e o usuário poderá definir o texto para cada peso. Por padrão, o sistema já deve ser criado com os textos abaixo:
0 - Not applicable
1 - Good to have
2 - Important
3 - Mandatory
-> nível de conhecimento: as opções sempre terão um id associado começando por 0, 1, 2, ..., seguido de um texto e existirá uma configuração de opções para TECH e outra para BUSINESS. Por padrão, o sistema já deve ser criado com as opções abaixo:
#TECH
0 - No knowledge
1 - Know the theory
2 - Limited practice
3 - Extensive practice
4 - Mastered the subject
#BUSINESS
0 - No knowledge
1 - Limited knowledge
2 - Good knowledge
3 - Able to present/teach
4 - Have presented/taught
Ainda na tela de configuração de regras, deve ser possível configurar:
-> range de nível de saúde: deve ser possível definir um range de % para cada nível de saúde (On Track, Warning, Critical) associado à opções de peso pré-configuradas. Por padrão, o sistema já deve ser criado com as opções abaixo:
#Para peso 1:
- On Track: 40% a 100%
- Warning: 0% a 39%
- Critical: nulo
#Para peso 2:
- On Track: 60% a 100%
- Warning: 40% a 59%
- Critical: 0% a 39%
#Para peso 3:
- On Track: 80% a 100%
- Warning: 50% a 79%
- Critical: 0% a 49%
-> Cobertura tech: representa qual valor mínimo de conhecimento (usuário poderá selecionar uma opção da lista de conhecimentos tech cadastrados) que representa o conhecimento mínimo necessário para cálculo de cobertura futuramente em um dashboard
-> Cobertura business: representa qual valor mínimo de conhecimento (usuário poderá selecionar uma opção da lista de conhecimentos business cadastrados) que representa o conhecimento mínimo necessário para cálculo de cobertura futuramente em um dashboard

Na tela de configuração de usuários, deve ser possível ver a lista dos usuários que já logaram no sistema e, para cada usuário, deve ser possível configurar:
- Team: seleção múltipla com as opções: Pre-Sales, Post-Sales (por padrão a seleção vem nula)
- Profile: seleção única com as opções: Admin, Leadership, Frontline (por padrão a seleção = Frontline)
- Type: seleção múltipla com as opções: Tech, Business (por padrão a seleção vem nula)

Deverá existir duas telas de dashboard (Dashboard Pre-Sales e Dashboard Post-Sales), sendo que cada usuário só consegue acessar a tela referente ao seu time.
Em cada tela de dashboard deve ser possível visualizar duas abas (Tech e Business) contendo 2 gráficos em cada uma, um abaixo do outro. Cada perfil só pode ter acesso à opção de dashboard referente ao seu time (pre-sales ou post-sales). Em cada tela também haverá um filtro chamado "Category" em combobox de seleção única que deve trazer a primeira opção = All e nas outras a lista de categorias cadastradas para o time da tela e type da aba em questão)

#Gráfico 1 [Primeiro gráfico da tela de Dashboard Pre-Sales, aba Tech]
- Nome: Categories
Gráfico de barras onde eixo Y = % (intervalo de 10 em 10) e eixo X Categorias associadas ao time e type em questão
O valor das barras das categorias deve ser = para cada item contido na categoria em questão, soma-se a quantidade total de usuários do time pre-sales e type tech que selecionaram um valor de nível de conhecimento no item >= valor configurado para Cobertura tech na tela de configuração de regras, divide pelo número total de usuários do time e type em questão e, no final tira, a média desse valor entre todos os itens da categoria
A cor da barra deve ser definida da seguinte forma:
- (média peso) Tira-se a média do peso de cada item contido na categoria em questão e arredonda o valor pra cima
- EA4335: caso o valor da barra esteja no range configurado na tela de configuração de regras como crítico para o peso obtido no média peso
- FBBC04: caso o valor da barra esteja no range configurado na tela de configuração de regras como warning para o peso obtido no média peso
- 34A853: caso o valor da barra esteja no range configurado na tela de configuração de regras como on track para o peso obtido no média peso

#Gráfico 2 [Segundo gráfico da tela de Dashboard Pre-Sales, aba Tech]
- Nome: Items
Gráfico de barras onde eixo Y = % (intervalo de 10 em 10) e eixo X Items associados às categorias associadas ao time e type em questão
O valor das barras dos itens deve ser = quantidade total de usuários do time pre-sales e type tech que selecionaram um valor de nível de conhecimento no item >= valor configurado para Cobertura tech na tela de configuração de regras dividido pelo número total de usuários do time e type em questão
A cor da barra deve ser definida da seguinte forma:
- EA4335: caso o valor da barra esteja no range configurado na tela de configuração de regras como crítico para o peso do item em questão
- FBBC04: caso o valor da barra esteja no range configurado na tela de configuração de regras como warning para o peso do item em questão
- 34A853: caso o valor da barra esteja no range configurado na tela de configuração de regras como on track para o peso do item em questão

Para as outras abas, seguir a mesma lógica de gráficos, porém com as referências associadas sempre ao time e type em questão.