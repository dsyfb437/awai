declare module 'prismjs' {
  type Piece = string | { type: string; content: Piece | Piece[] };
  const prism: {
    languages: Record<string, object>;
    tokenize(input: string, grammar: object): Piece[];
  };
  export default prism;
}
