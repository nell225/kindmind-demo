// Menu and console are paired by a game ID. Only the selected game is
// connected to the document, so it owns the keyboard and animation clock.
class GameRoom extends HTMLElement {
  connectedCallback() {
    const screen=this.querySelector('#pop-console');
    const games=new Map([...screen.children].map(game=>[game.dataset.gamePanel,game]));
    const choices=[...this.querySelectorAll('[data-game]')];
    const select=(id,play)=>{
      const game=games.get(id);
      if (!game) return;
      if (screen.firstElementChild!==game || screen.children.length>1) screen.replaceChildren(game);
      for (const button of choices) {
        if (button.dataset.game===id) button.setAttribute('aria-current','true');
        else button.removeAttribute('aria-current');
      }
      if (play) {
        if (!game.playing) game.start();
        screen.scrollIntoView({block:'nearest'});
      }
    };
    for (const button of choices) {
      button.disabled=!games.has(button.dataset.game);
      button.onclick=()=>select(button.dataset.game,true);
    }
    select(choices[0].dataset.game,false);
  }
}
if (!customElements.get('km-game-room')) customElements.define('km-game-room',GameRoom);
