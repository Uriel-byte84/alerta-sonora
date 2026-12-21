namespace AlertaSonora.Api.Models;

public sealed class EventoAlerta
{
    public int Id { get; set; }
    public string Hora { get; set; } = string.Empty;
    public string Modo { get; set; } = string.Empty;
    public double Nivel { get; set; }
    public string Origen { get; set; } = string.Empty;
    public string Etiqueta { get; set; } = "sin_clasificar_py";
    public DateTime RegistradoUtc { get; set; } = DateTime.UtcNow;
}
