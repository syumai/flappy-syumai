import Game from "./game";
import { getLocale } from "./locale";

export default async function Home() {
  return <Game locale={await getLocale()} />;
}
