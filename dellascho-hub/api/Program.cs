using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using api.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Tambahan CORS biar Next.js (localhost:3000) boleh akses API ini
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=dellascho.db"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseCors("AllowFrontend"); // Panggil kebijakan CORS di sini
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();