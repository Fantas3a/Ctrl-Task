// Seleciona todos os elementos que têm a classe "dropbotao" (os botões do dropdown)
document.querySelectorAll(".dropbotao").forEach(botao => {
    // Adiciona um evento de clique para cada botão encontrado
    botao.addEventListener("click", function (e) {
        
        // Impede que o clique se propague para outros elementos da página,
        // evitando que o dropdown feche imediatamente ao abrir
        e.stopPropagation(); 

        // Fecha todos os outros dropdowns antes de abrir o clicado
        document.querySelectorAll(".aba").forEach(aba => {
            if (aba !== this.nextElementSibling) {
                aba.classList.remove("show");
            }
        });

        // Alterna a exibição da aba correspondente ao botão clicado.
        // Se estiver fechada, adiciona "show"; se estiver aberta, remove.
        this.nextElementSibling.classList.toggle("show");
    });
});

// Fecha dropdowns ao clicar fora
document.addEventListener("click", function () {
    document.querySelectorAll(".aba").forEach(aba => aba.classList.remove("show"));
});