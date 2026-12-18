# Dream Tracker

Rastreador de candidaturas a universidades no exterior. Cada aluno acompanha os prazos e requisitos das suas aplicações, e o mentor vê numa única tela quem tem prazo próximo com algo ainda pendente.

Projeto de estudo, construído como hipótese de produto para um preparatório de admissão internacional.

## O problema

Um preparatório acompanha centenas de alunos. Cada aluno aplica para várias universidades, e cada aplicação tem prazo, rodada (ED, EA, RD), redações, cartas de recomendação, testes e documentos. Quando esse acompanhamento vive em planilhas, o mentor descobre um atraso quando ele já aconteceu.

O Dream Tracker responde a uma pergunta: **quais alunos meus têm prazo nos próximos 14 dias com algum requisito ainda não concluído?**

## Fluxo da demonstração

1. **Visão do mentor:** a lista de alunos em risco, ordenada por prazo. Aplicações atrasadas aparecem primeiro.
2. **Visão do aluno:** as aplicações com os requisitos de cada uma.
3. O aluno marca um requisito como concluído.
4. De volta à visão do mentor, o aluno saiu da lista de risco.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Front-end | React 19 + TypeScript + Vite |
| API | FastAPI (Python 3.12) + psycopg 3 |
| Banco | PostgreSQL 16 |
| Ambiente | Docker Compose |

## Como rodar

Pré-requisitos: Docker Desktop e Node.js 22 LTS.

```bash
# 1. Variáveis do banco
cp .env.example .env            # PowerShell: Copy-Item .env.example .env

# 2. Banco + API
docker compose up -d --build

# 3. Front-end
cd frontend
npm install
npm run dev
```

| Endereço | O que é |
| --- | --- |
| http://localhost:5173 | Aplicação |
| http://localhost:8000/docs | Documentação interativa da API |
| localhost:5433 | Postgres (usuário, senha e banco no `.env`) |

**Recriar os dados de exemplo:** `docker compose down -v && docker compose up -d`. O seed usa datas relativas (`CURRENT_DATE + 5`), calculadas quando o banco é inicializado, então recriar o banco mantém a demonstração coerente em qualquer dia.

**Rodar a API fora do Docker (desenvolvimento):** pare o container (`docker compose stop api`), crie `backend/.env` com `DATABASE_URL=postgresql://dream:dream@localhost:5433/dream_tracker` e, dentro de `backend/`, rode `uvicorn app.main:app --reload` com o venv ativo.

## Arquitetura

```
Navegador ─► Vite :5173 ──/api──► FastAPI :8000 ──► PostgreSQL :5432
             (proxy)               rotas → services → repositórios
```

| Camada | Pasta | Responsabilidade |
| --- | --- | --- |
| Rotas | `backend/app/routers` | HTTP: parâmetros, validação, códigos de status |
| Services | `backend/app/services` | Orquestrar repositórios e montar respostas compostas |
| Repositórios | `backend/app/repositories` | SQL, e nada de HTTP |
| Schemas | `backend/app/schemas.py` | Contrato das respostas (Pydantic) |
| Banco | `db/init` | Schema e seed, a fonte da verdade do modelo |

## Modelo de dados

| Tabela | O que guarda | Relação |
| --- | --- | --- |
| `mentors` | Mentores | 1 mentor : N alunos |
| `students` | Alunos e ano de conclusão do ensino médio | N alunos : 1 mentor |
| `universities` | Universidades, com país em código ISO | 1 universidade : N aplicações |
| `applications` | Aluno × universidade: rodada, prazo e status | N requisitos por aplicação |
| `requirements` | Redações, cartas, testes, documentos e o status de cada um | N : 1 aplicação |

Regras garantidas pelo próprio banco:

- `CHECK` em todos os status e rodadas
- `UNIQUE (student_id, university_id, round)`: sem aplicação duplicada
- Índice único parcial: **no máximo uma aplicação Early Decision por aluno**, porque o ED é vinculante
- `ON DELETE RESTRICT` de mentor para aluno e de universidade para aplicação; `CASCADE` de aluno para aplicação e de aplicação para requisito

## Endpoints

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/health` | Verifica API e banco |
| GET | `/mentors/{id}/at-risk?window_days=14` | Aplicações do mentor com prazo na janela e requisitos pendentes (404 se o mentor não existe) |
| GET | `/students/{id}/applications` | Aplicações do aluno com os requisitos aninhados |
| PATCH | `/requirements/{id}` | Atualiza o status de um requisito |

## Decisões e trade-offs

| Decisão | Alternativa | Por quê |
| --- | --- | --- |
| SQL com psycopg 3, sem ORM | SQLAlchemy ORM | O schema em SQL é a única fonte da verdade, e as queries ficam visíveis e otimizáveis. Em troca, não há as conveniências do ORM, e todo valor vai por parâmetro para evitar SQL injection |
| Endpoints síncronos + pool de conexões | async | O gargalo é o banco (pool de 5 conexões, queries de milissegundos). O async compensaria com chamadas lentas e muito concorrentes, como uma futura API de IA |
| Duas queries + agrupamento em O(A+R) na visão do aluno | Uma query por aplicação (N+1) | O número de queries é constante (2), seja com 1 ou com 100 aplicações. É o mesmo princípio do eager loading |
| `deadline` como `DATE` | `TIMESTAMPTZ` | Um prazo de aplicação é um dia do calendário, não um instante. `TIMESTAMPTZ` fica para momentos, como `created_at` |
| `TEXT` + `CHECK` para status | `ENUM` do Postgres | É fácil adicionar ou remover valores. Num `ENUM`, remover ou renomear é trabalhoso |
| `UPDATE ... RETURNING` | `SELECT` antes do `UPDATE` | Uma ida ao banco, e sem a janela entre verificar e atualizar |
| Transação controlada pela rota | Commit no repositório | Quem conhece a unidade de trabalho é o caso de uso. O commit acontece antes de a resposta ser enviada |
| Proxy do Vite | CORS no FastAPI | Em desenvolvimento, front e API ficam na mesma origem, como num deploy atrás de um reverse proxy |
| Atualizar o estado com a resposta do `PATCH` | Atualização otimista | A tela só mostra o que o banco confirmou. Se der erro, nada precisa ser desfeito |

## Simplificações conscientes

- Sem autenticação. As listas de mentores e alunos no front-end estão fixas no código
- O schema é aplicado por scripts de inicialização do Postgres, não por migrations
- O seed usa ids fixos, o que só funciona porque o banco sempre nasce vazio
- ED II (segunda rodada vinculante) não está modelado
- Ainda não há validação de que o `due_date` de um requisito é anterior ao prazo da aplicação: um `CHECK` não enxerga outra tabela
- Ainda não há testes automatizados

## Próximos passos

- Testes com pytest para a query de risco e as regras de escrita
- Migrations versionadas (Alembic)
- Autenticação com JWT e papéis (aluno, mentor)
- Webhook quando uma aplicação entra em risco, para automações no n8n
- Tipos do TypeScript gerados a partir do OpenAPI da API
- React Router e TanStack Query no front-end
- Revisão de redações com histórico de versões e um primeiro parecer de IA baseado numa rubrica, sempre validado pelo mentor (a IA não escreve a redação)
- Deploy no Azure
