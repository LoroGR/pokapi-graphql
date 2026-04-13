const { createYoga } = require('graphql-yoga');
const { createSchema } = require('graphql-yoga');
const { createServer } = require('http');

const typeDefs = `
  type Pokemon {
    id: Int!
    name: String!
    height: Int
    weight: Int
    sprites: Sprites
    types: [Type!]
    stats: [Stat!]
  }

  type Sprites {
    front_default: String
  }

  type Type {
    type: TypeInfo
  }

  type TypeInfo {
    name: String
  }

  type Stat {
    base_stat: Int
    stat: StatInfo
  }

  type StatInfo {
    name: String
  }

  type Query {
    pokemon(name: String!): Pokemon
    allPokemon(limit: Int = 20): [Pokemon]
  }
`;

const resolvers = {
  Query: {
    pokemon: async (_, { name }) => {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
      const data = await res.json();
      return {
        id: data.id,
        name: data.name,
        height: data.height,
        weight: data.weight,
        sprites: data.sprites,
        types: data.types,
        stats: data.stats
      };
    },

    allPokemon: async (_, { limit }) => {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}`);
      const data = await res.json();
      const promises = data.results.map(async (p) => {
        const detail = await fetch(p.url).then(r => r.json());
        return {
          id: detail.id,
          name: detail.name,
          height: detail.height,
          weight: detail.weight,
          sprites: detail.sprites,
          types: detail.types,
          stats: detail.stats
        };
      });
      return Promise.all(promises);
    }
  }
};

// === CRIAÇÃO DO SCHEMA ===
const schema = createSchema({ typeDefs, resolvers });

const yoga = createYoga({ schema });

const server = createServer(yoga);

server.listen(4000, () => {
  console.log('🚀 Servidor GraphQL rodando em http://localhost:4000/graphql');
  console.log('Abra no navegador: http://localhost:4000/graphql');
});