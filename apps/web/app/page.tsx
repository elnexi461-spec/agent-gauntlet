import Gauntlet from './gauntlet';
import { getScenarioCards } from '../lib/scenario-cards';

export default function Home() {
  return <Gauntlet scenarios={getScenarioCards()} />;
}
