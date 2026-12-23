namespace Cinema.Api.Data;

public static class Seed
{
    public static void Run(AppDb db, IConfiguration cfg)
    {
        if (!db.Users.Any())
        {
            db.Users.Add(new AdminUser
            {
                Login = cfg["Admin:Login"],
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(cfg["Admin:Password"])
            });
        }

        if (!db.Halls.Any())
        {
            db.Halls.Add(new Hall { Name = "Малый зал", Address = "ул. Ленина, 12", Rows = 8, SeatsInRow = 12 });
            db.Halls.Add(new Hall { Name = "Большой зал", Address = "пр. Мира, 40", Rows = 10, SeatsInRow = 20 });
            db.SaveChanges();
        }

        if (!db.Events.Any())
        {
            var halls = db.Halls.OrderBy(x => x.Id).ToList();
            var items = new[]
            {
                new Event { Title = "Ночной экспресс", Genre = "Триллер", Duration = 112, AgeRating = 16, Color = "#ff6b57",
                    Description = "Ночной поезд идёт без остановок, а один из пассажиров знает о крушении заранее." },
                new Event { Title = "Тихий океан", Genre = "Драма", Duration = 128, AgeRating = 12, Color = "#ffd23f",
                    Description = "Рыбак возвращается в посёлок, где его не видели двадцать лет, и находит дом пустым." },
                new Event { Title = "Лисья нора", Genre = "Мультфильм", Duration = 86, AgeRating = 0, Color = "#5ce1b0",
                    Description = "Лисёнок ищет дорогу домой через зимний лес и собирает по пути странную команду." },
                new Event { Title = "Ревизор", Genre = "Комедия", Duration = 150, AgeRating = 12, Color = "#ff8fc7",
                    Description = "Спектакль по Гоголю: в город приезжает человек, которого принимают за проверяющего." },
                new Event { Title = "Последний дирижёр", Genre = "Драма", Duration = 140, AgeRating = 16, Color = "#b9a4ff",
                    Description = "Оркестр теряет зал, и дирижёр даёт последний концерт под открытым небом." },
                new Event { Title = "Солнечный кот", Genre = "Мультфильм", Duration = 78, AgeRating = 0, Color = "#ffb347",
                    Description = "Кот с пятном на спине уверен, что может зажигать солнце, и спорит об этом с тучами." },
                new Event { Title = "Холодный расчёт", Genre = "Детектив", Duration = 118, AgeRating = 18, Color = "#7fd1ff",
                    Description = "Следователь за три дня должен понять, кто из пяти наследников подделал завещание." }
            };

            for (int i = 0; i < items.Length; i++)
            {
                var hall = halls[i % 2];
                for (int d = 0; d < 6; d++)
                {
                    foreach (var h in new[] { 13, 18, 21 })
                    {
                        if ((d + h + i) % 3 == 0)
                        {
                            items[i].Sessions.Add(new Session
                            {
                                HallId = hall.Id,
                                StartsAt = DateTime.Today.AddDays(d).AddHours(h),
                                Price = 300 + h * 10
                            });
                        }
                    }
                }
                db.Events.Add(items[i]);
            }
        }

        db.SaveChanges();
    }
}
