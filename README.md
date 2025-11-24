# 🏎️ A Grande Corrida: BFS vs DFS

## 📋 Sobre o Projeto

Este projeto é uma aplicação web interativa desenvolvida para a disciplina de **ESTRUTURAS DE DADOS 2**, com foco em **Algoritmos de Busca em Grafos**. A aplicação compara **Busca em Largura (BFS)** e **Busca em Profundidade (DFS)**, colocando-os para "competir" em um labirinto desenhado pelo usuário.

O objetivo é visualizar intuitivamente como cada algoritmo explora o espaço de estados: o BFS expandindo uniformemente como uma onda, e o DFS mergulhando fundo em caminhos específicos.

## 🎥 Funcionalidades

### Visualização
- **Rastro Azul (BFS):** Mostra a expansão em camadas.
- **Rastro Vermelho (DFS):** Mostra a exploração em profundidade.
- **Caminho Final:** Destaca o caminho encontrado pelo algoritmo vencedor.
- **Lógica de Sobreposição:** Se ambos visitam a mesma célula, a cor do último algoritmo prevalece, permitindo ver a "disputa" por território.

### 🎓 Informações Acadêmicas

- **Disciplina:** Inteligência Artificial / Estrutura de Dados
- **Assunto:** Algoritmos de Busca (Grafos)
- **Professor:** [Nome do Professor]
- **Discente:** [Seu Nome]
- **Matrícula:** [Sua Matrícula]
- **Instituição:** [Sua Instituição]

## 🛠️ Tecnologias Utilizadas

- **[React 19](https://react.dev/)** 
- **[TypeScript](https://www.typescriptlang.org/)** 
- **[Tailwind CSS](https://tailwindcss.com/)** 
- **Generators (ES6)** 

## 🧠 Teoria Aplicada

### 1. BFS (Breadth-First Search) - Busca em Largura
- **Estrutura de Dados:** Fila (Queue - FIFO).
- **Comportamento:** Explora todos os vizinhos do nível atual antes de passar para o próximo.
- **Garantia:** Em grafos não ponderados (como este grid), **sempre encontra o caminho mais curto**.

### 2. DFS (Depth-First Search) - Busca em Profundidade
- **Estrutura de Dados:** Pilha (Stack - LIFO).
- **Comportamento:** Avança o máximo possível por um ramo antes de fazer *backtracking*.
- **Característica:** Tende a encontrar caminhos longos e não garante a rota mais curta, mas pode ser mais eficiente em memória em certas topologias de árvores profundas.

## 🚀 Como Rodar o Projeto

### Instalação

1. **Clone o repositório:**
```bash
git clone https://github.com/EDAII/BFS-VS-DFS-A-GRANDE-CORRIDA
cd a-grande-corrida-bfs-dfs
```

2. **Instale as dependências:**
```bash
npm install
# ou
yarn install
```

3. **Execute o projeto:**
```bash
npm start
# ou
npm run dev
```

4. **Acesse no navegador:**
```
http://localhost:3000
```

## 💻 Autor

<div align="center">
  <a href="https://github.com/kauaneiras">
    <img src="https://avatars.githubusercontent.com/u/43351064?v=4" width="150px" style="border-radius: 50%;" alt="Foto de Kauan de Torres Eiras"/>
    <br/>
    <sub><b>Kauan de Torres Eiras</b></sub>
  </a>
  
  <br/>
  
  📚 **Matrícula:** 232014727  
  📧 **Email:** [232014727@aluno.unb.br](mailto:232014727@aluno.unb.br)  
  💻 **GitHub:** [@kauaneiras](https://github.com/Kauaneiras)
  
</div>

---

<div align="center">
  Desenvolvido para a disciplina de Estrutura de Dados 2 - UnB
</div>