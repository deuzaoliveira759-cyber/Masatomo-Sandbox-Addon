// 1. O bloco DEVE ser criado no nível raiz do arquivo (fora de eventos)
const resonanceSource = extend(PowerSource, "resonance-source", {
    // Sobrescreve o updateTile para tentar alimentar blocos vizinhos de ressonância
    updateTile() {
        this.super$updateTile();
        
        // Tenta preencher propriedades comuns de ressonância/calor/energia nos blocos adjacentes
        if (this.proximity) {
            this.proximity.each(other => {
                if (other.resonance !== undefined) other.resonance = 100000;
                if (other.heat !== undefined) other.heat = 100000;
            });
        }
    }
});

// 2. Configurações básicas do bloco
resonanceSource.localizedName = "Resonance Source";
resonanceSource.description = "Generates infinite resonance. Sandbox only.";
resonanceSource.size = 1;
resonanceSource.health = 10000;
resonanceSource.powerProduction = 1000000 / 60; // Gera 1.000.000 de energia/s
resonanceSource.buildVisibility = BuildVisibility.sandboxOnly;
resonanceSource.category = Category.power;
resonanceSource.alwaysUnlocked = true;
