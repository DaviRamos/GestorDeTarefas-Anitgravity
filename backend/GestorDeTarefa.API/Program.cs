using GestorDeTarefa.API.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi(); // .NET 10 uses AddOpenApi usually or sticking to Swashbuckle? template uses likely AddOpenApi or similar. Let's assume standard template.
// Actually standard .NET 9/10 might default to Microsoft.AspNetCore.OpenApi. Let's stick to standard if possible or add Swashbuckle if missing.
// The "dotnet new webapi" in .NET 9+ includes "Microsoft.AspNetCore.OpenApi".

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<GestorDeTarefa.API.Application.Services.ISectionService, GestorDeTarefa.API.Application.Services.SectionService>();
builder.Services.AddScoped<GestorDeTarefa.API.Application.Services.ITaskService, GestorDeTarefa.API.Application.Services.TaskService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // or UseSwagger/UseSwaggerUI if using Swashbuckle.
    // NOTE: .NET 9+ new templates use MapOpenApi usually for the built-in support.
    // However, if we want Swagger UI, we might need Scalar or SwaggerUI.
    // Let's assume the template included "Scalar.AspNetCore" or similar or just keep it simple.
    // Standard template in .NET 9+ usually has MapOpenApi();
    // But to be safe and visible, I check what packages are there. I'll just use MapOpenApi() for now.
}

app.UseHttpsRedirection();

app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();
