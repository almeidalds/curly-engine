# CTM Brasil — Gestão de Manutenção

Aplicação administrativa responsiva para acompanhamento de solicitações de manutenção do CTM Brasil. Esta versão opera integralmente com dados fictícios e uma camada de serviços simulada, preparada para substituição posterior pelos serviços gerados para Microsoft Dataverse / Power Apps Code Apps.

## Executar localmente

```bash
npm install
npm run dev
```

Para validar a compilação de produção:

```bash
npm run build
```

## Arquitetura

- `src/components`: componentes reutilizáveis de layout, interface e manutenção.
- `src/pages`: Visão Geral, Solicitações, Quartos e Histórico.
- `src/services`: dados de demonstração e contrato simulado de acesso a dados.
- `src/hooks`: estado e orquestração assíncrona da aplicação.
- `src/types`: modelos TypeScript das entidades.
- `src/config`: categorias, responsáveis e usuário de demonstração.
- `src/utils`: formatação e pesquisa.

Nenhum banco de dados, autenticação ou serviço externo é necessário nesta fase.
