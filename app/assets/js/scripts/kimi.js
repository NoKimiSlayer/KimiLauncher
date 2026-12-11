/**
 * Kimi Launcher: deslizador de RAM en la pantalla principal.
 *
 * Usa los mismos valores que la pestaña Java de Helios (oculta): ConfigManager.get/setMaxRAM y
 * setMinRAM por servidor. El mínimo y el valor inicial vienen del catálogo
 * (javaOptions.ram.minimum / recommended); el máximo, de la RAM del PC (como Helios).
 */

const kimiRamRange = document.getElementById('kimiRamRange')
const kimiRamLabel = document.getElementById('kimiRamLabel')

function kimiParseGB(value) {
    if (value == null) return null
    const n = Number.parseFloat(value)
    if (Number.isNaN(n)) return null
    return /m$/i.test(value) ? n / 1024 : n
}

function kimiFormatGB(gb) {
    return (Number.isInteger(gb) ? gb : gb.toFixed(1)) + ' GB'
}

async function kimiRefreshRam() {
    try {
        const serverId = ConfigManager.getSelectedServer()
        if (serverId == null) return
        const distro = await DistroAPI.getDistribution()
        const serv = distro.getServerById(serverId)
        if (serv == null) return

        const ram = serv.rawServer.javaOptions?.ram
        const min = ConfigManager.getAbsoluteMinRAM(ram)
        const max = Math.max(min, ConfigManager.getAbsoluteMaxRAM(ram))
        let current = kimiParseGB(ConfigManager.getMaxRAM(serverId)) ?? min
        current = Math.min(max, Math.max(min, current))

        kimiRamRange.min = min
        kimiRamRange.max = max
        kimiRamRange.value = current
        kimiRamLabel.textContent = kimiFormatGB(current)
        kimiRamRange.disabled = min === max
    } catch (err) {
        console.warn('Kimi: no se pudo preparar el deslizador de RAM', err)
    }
}

kimiRamRange.addEventListener('input', () => {
    kimiRamLabel.textContent = kimiFormatGB(Number(kimiRamRange.value))
})

kimiRamRange.addEventListener('change', () => {
    const serverId = ConfigManager.getSelectedServer()
    if (serverId == null) return
    const gb = Number(kimiRamRange.value)
    ConfigManager.setMaxRAM(serverId, gb + 'G')
    // La RAM inicial (-Xms) no puede quedar sobre la máxima.
    if ((kimiParseGB(ConfigManager.getMinRAM(serverId)) ?? 0) > gb) {
        ConfigManager.setMinRAM(serverId, gb + 'G')
    }
    ConfigManager.save()
})
