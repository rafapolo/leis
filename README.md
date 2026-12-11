# leis

Leis brasileiras versionadas como um repositório git, **com as datas reais das mudanças**.

Cada norma é um arquivo Markdown. O primeiro commit de um arquivo é a publicação da norma. Cada commit seguinte é uma lei, emenda ou decreto que a alterou, datado no dia em que essa norma alteradora foi assinada. O autor do commit é a própria norma alteradora.

| | |
|---|---:|
| Normas com histórico | 2.842 (federais, estaduais e de 9 municípios) |
| Commits | 11.083 |
| Normas alteradoras distintas | 10.017 |
| Período | 1837 – 2026 |

## Como usar

```bash
git clone https://github.com/rafapolo/leis && cd leis

# histórico do ECA, como um git log
git log --date=short --format='%ad  %an  %s' -- federal/br-federal-lei-1990-07-13-8069.md

# qual lei escreveu cada dispositivo da Constituição
git blame --date=short federal/br-federal-constituicao-1988-10-05.md

# o que a Lei 12.010/2009 mudou, em todas as normas
git log -p --author='Lei nº 12.010/2009'

# o Código Penal como estava em 1º de janeiro de 2000
git show "$(git rev-list -1 --before=2000-01-01 main)":federal/br-federal-decreto-lei-1940-12-07-2848.md

# quantas alterações cada norma recebeu
git log --format= --name-only | sort | uniq -c | sort -rn | head
```

### No GitHub

O filtro `?author=` do GitHub só aceita e-mail ou usuário, não o nome do autor. Para filtrar pela norma alteradora, use o e-mail do commit, que é o nome da norma em minúsculas, com hífens, seguido de `@<jurisdição>.leis.invalid`:

- [o que a Lei nº 12.010/2009 mudou](https://github.com/rafapolo/leis/commits/main?author=lei-n-12-010-2009%40federal.leis.invalid) → `lei-n-12-010-2009@federal.leis.invalid`
- [o que a Lei nº 25.974/2026 de MG mudou na Lei 6.763/1975](https://github.com/rafapolo/leis/commits/main/estaduais/MG/br-mg-lei-1975-12-26-6763.md?author=lei-n-25-974-2026%40mg.leis.invalid) → `lei-n-25-974-2026@mg.leis.invalid`

Um link com `?author=Lei nº …` sempre volta vazio. Para descobrir o e-mail de uma norma: `git log -1 --format=%ae --author='Lei nº 12.010/2009'`.

As normas mais alteradas: a Lei 14.485/2007 de São Paulo, que consolida as datas comemorativas da cidade (1.240 commits); a lei catarinense que consolida os títulos de utilidade pública (632); a CLT (167); a Constituição de 1988 (105); o Código Penal (101).

## Mensagens de commit

```
Lei nº 12.015/2009 (federal) altera 3 normas

LEI Nº 12.015, DE 7 DE AGOSTO DE 2009
Altera o Título VI da Parte Especial do Decreto-Lei no 2.848 …

Normas alteradas:
- Decreto-Lei nº 2.848/1940 (federal) — federal/br-federal-decreto-lei-1940-12-07-2848.md (+26 ~15 −5)
- Lei nº 8.069/1990 (federal) — federal/br-federal-lei-1990-07-13-8069.md (+4)
- Lei nº 8.072/1990 (federal) — federal/br-federal-lei-1990-07-25-8072.md (~2)

Data-Real: 2009-08-07
Fonte: https://…
```

`+` = trechos incluídos, `~` = nova redação, `−` = revogações, contados pelas notas do texto.

Campos no fim da mensagem:

- `Data-Real:` é a data da norma alteradora (ou da publicação).
- `Data-Aproximada: sim` aparece quando a fonte só dá o ano (cerca de 14% das normas alteradoras). Nesse caso o commit fica em 1º de janeiro daquele ano.
- `Acervo:` aponta para o arquivo de origem.

### Antes de 1970

O git não aceita datas anteriores a 1º de janeiro de 1970. As 441 publicações e alterações mais antigas (CLT, Código Penal, leis provinciais do Império…) ficam datadas em **1970-01-01**, na ordem cronológica certa, com a data verdadeira em `Data-Real:`.

## Como o histórico foi reconstruído

Os textos vêm do acervo [Licitei/leis](https://github.com/Licitei/leis), que copia as normas das fontes oficiais (Planalto, Câmara, assembleias, câmaras municipais) já consolidadas. Esses textos consolidados guardam duas coisas que permitem voltar no tempo:

1. **As notas de alteração**, como "(Incluído pela Lei nº 12.010, de 2009)", "(Redação dada pela Emenda Constitucional nº 45, de 2004)" ou "(Revogado pelo art. 3º da Lei nº 13.438, de 30/12/1999)". Delas sai qual norma mudou cada linha e quando.
2. **A redação antiga riscada** (`~~assim~~`), que muitas fontes mantêm logo acima da redação nova.

Para cada linha, o script calcula a data de entrada e a de saída:

- uma linha sem nota existe desde a publicação;
- uma linha com "Incluído" ou "Redação dada" entra na data da norma alteradora;
- uma linha riscada sai quando entra a redação seguinte do mesmo dispositivo, ou na data da norma que a revogou;
- um aviso "(Revogado pela …)" entra na data da revogação.

A versão de uma norma numa data é o conjunto das linhas que estavam em vigor naquele dia. As datas das normas alteradoras vêm da própria nota ou, quando a nota só tem o ano, do índice do acervo.

## Limites

- **Nem toda fonte guarda a redação anterior.** Quando a nota diz "Redação dada", mas a fonte não traz o texto antigo riscado, o histórico mostra o dispositivo com a marca `[redação anterior não preservada na fonte]` até a data da mudança. O `git blame` continua certo, mas não dá para ver o que estava escrito antes.
- **Leitura automática.** As notas são lidas por expressões regulares. Cerca de 1,5% delas têm formatos que não foram reconhecidos, e essas linhas aparecem como se estivessem lá desde a publicação.
- **Vigência não é o mesmo que assinatura.** A data do commit é a da norma alteradora, não a de quando a mudança passou a valer.
- **Só entram normas com notas de alteração.** São 2.842 das 232.848 normas do acervo de origem. Normas que nunca foram alteradas, ou cujas fontes não marcam alterações, não aparecem aqui.
- Isto não é publicação oficial. Para qualquer uso jurídico, confira o texto na fonte oficial.

## Origem e licença

Textos: acervo [Licitei/leis](https://github.com/Licitei/leis) (licença MIT). Atos normativos oficiais não são protegidos por direito autoral (Lei 9.610/1998, art. 8º, IV). A reconstrução do histórico e este README seguem a mesma licença MIT, no arquivo `LICENSE`.
