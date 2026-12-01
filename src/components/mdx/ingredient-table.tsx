import { formatPersianNumber } from '@/lib/numerals';
import type { IngredientGroup } from '@/lib/schemas';
import { strings } from '@/lib/strings';

type IngredientTableProps = {
  groups: readonly IngredientGroup[];
};

function quantityLabel(quantity: number | null): string {
  return quantity === null ? strings.recipe.noQuantity : formatPersianNumber(quantity);
}

/** Grouped ingredient list with Persian digits and RTL alignment. */
export function IngredientTable({ groups }: IngredientTableProps) {
  return (
    <div className="ingredient-groups">
      {groups.map((group, groupIndex) => (
        <section key={groupIndex} className="ingredient-group">
          {group.group ? <h3 className="ingredient-group-title">{group.group}</h3> : null}
          <ul className="ingredient-list">
            {group.items.map((item, itemIndex) => (
              <li key={itemIndex} className="ingredient-item">
                <span className="ingredient-quantity">{quantityLabel(item.quantity)}</span>
                {item.unit ? <span className="ingredient-unit">{item.unit}</span> : null}
                <span className="ingredient-name">{item.name}</span>
                {item.note ? <span className="ingredient-note">{item.note}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}