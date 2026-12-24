# ELNY Matemática

Grátis, do básico à álgebra. Para escola, ENEM e concursos.

App gratuito para aprender e praticar Matemática, com correção passo a passo.
Começou como um treino de tabuada e agora cresce em módulos.

**Acesse:** https://lellisjr88.github.io/tabuada/

## Como funciona

- Os exercícios são **gerados pelo código**, com números sorteados: a prática não acaba e nada é copiado de apostila.
- Quando você erra, o app mostra o **passo a passo** daquela conta.
- Cada módulo tem três modos: **Aprender** (explicação curta + exemplo que se revela passo a passo), **Praticar** (lista de exercícios com correção) e **Desafio** (10 contas misturadas, com cronômetro e recorde).
- O progresso fica salvo no próprio navegador (localStorage), sem cadastro.

## Módulos

| Módulo | Situação |
|---|---|
| 1. Operações básicas (tabuada, 4 operações, divisão com resto, decimais, regra de sinais, expressões) | ✅ |
| 2. Divisibilidade e frações (critérios, primos com crivo clicável, fatoração, divisores, MMC e MDC, situações-problema, frações, números mistos, dízimas) | ✅ |
| 3. Proporção e porcentagem (razão, proporção, direta ou inversa, divisão proporcional, regra de três simples e composta com montador de tabela, porcentagem, aumentos e descontos, variações sucessivas) | ✅ |
| 4. Potências e raízes (potências, propriedades, expoente negativo e fracionário, notação científica com a vírgula que anda, raízes, simplificação com formação de pares, contas com radicais, racionalização) | ✅ |
| 5. Álgebra (valor numérico, polinômios, produtos notáveis, equação e inequação do 1º grau com a balança da equação, sistemas por adição e substituição, equação do 2º grau com Bhaskara passo a passo, soma e produto) | ✅ |

## Estrutura

```
index.html        página inicial
modulo1.html      Módulo 1
modulo2.html      Módulo 2
modulo3.html      Módulo 3
modulo4.html      Módulo 4
modulo5.html      Módulo 5
css/app.css       visual compartilhado
js/motor.js       motor de exercícios (lista, correção, passo a passo, desafio, progresso)
js/modulo1.js     geradores e textos do Módulo 1
js/modulo2.js     geradores e textos do Módulo 2
js/modulo3.js     geradores e textos do Módulo 3
js/modulo4.js     geradores e textos do Módulo 4
js/modulo5.js     geradores e textos do Módulo 5
```

Site estático: não precisa de instalação nem servidor. Para testar no computador, abra o `index.html` no navegador.

## Fontes de conferência do Módulo 5

Os textos e exercícios foram escritos para o app. Os assuntos e as regras foram conferidos nos módulos gratuitos do Portal da OBMEP (IMPA):

- Produtos notáveis e fatoração: https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=14
- Equações e inequações do 1º grau: https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=44
- Sistemas de equações do 1º grau: https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=24
- Equações do 2º grau (fórmula resolvente, soma e produto): https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=25
