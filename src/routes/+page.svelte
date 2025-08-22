<script lang="ts">
  import Game from '../components/Game.svelte';
  import { setContext } from '../game/context';
  
  // Set up game context
  setContext();
</script>

<Game />
