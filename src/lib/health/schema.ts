import { z } from "zod";

export const createHealthEventSchema = z
  .object({
    type: z.enum(["sick", "injured", "travel"]),
    start_date: z.iso.date(),
    end_date: z.iso
      .date()
      .or(z.literal(""))
      .transform((val) => {
        if (val === "") return null;
        return val;
      }),
    note: z
      .string()
      .trim()
      .max(500, "Note can contain 500 characters at most")
      .transform((val) => {
        if (val === "") return null;
        return val;
      }),
  })
  .refine(
    (data) => data.end_date === null || data.end_date >= data.start_date,
    {
      message: "End date can't be before the start date",
      path: ["end_date"],
    },
  );

export const deleteHealthEventSchema = z.object({
  id: z.uuid(),
});

export const endHealthEventSchema = z.object({
  id: z.uuid(),
  end_date: z.iso.date({ error: "Please choose the day you recovered." }),
});
