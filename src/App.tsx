import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { ErrorBoundary } from "./components/ErrorBoundary";

type AppProps = {
  /** Caminho pedido. No navegador vem de `window.location`; no build, identifica o documento a gerar. */
  pathname: string;
  /** A página chegou pré-renderizada e está sendo hidratada (spec 0010). */
  hydrated?: boolean;
};

// Uma página só: a raiz mostra o portfólio, qualquer outro caminho o 404. O caminho chega por prop
// para a mesma árvore renderizar no build (sem `window`) e no navegador.
const App = ({ pathname, hydrated = false }: AppProps) => (
  <ErrorBoundary>{pathname === "/" ? <Index hydrated={hydrated} /> : <NotFound pathname={pathname} />}</ErrorBoundary>
);

export default App;
